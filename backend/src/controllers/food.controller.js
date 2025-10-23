const foodModel = require('../models/food.model');
const storageService = require('../services/storage.service');
const likeModel = require("../models/likes.model")
const saveModel = require("../models/save.model")
const { v4: uuid } = require("uuid")


async function createFood(req, res) {
    try {
        console.log('=== Create Food Request Start ===');
        console.log('Request body:', {
            name: req.body.name,
            description: req.body.description
        });
        console.log('File received:', {
            exists: !!req.file,
            mimetype: req.file?.mimetype,
            size: req.file?.size
        });
        console.log('Food partner ID:', req.foodPartner?._id);

        if (!req.foodPartner) {
            return res.status(401).json({
                message: "Not authorized as food partner"
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Video file is required"
            });
        }

        if (!req.body.name || !req.body.description) {
            return res.status(400).json({
                message: "Name and description are required"
            });
        }

        let fileUploadResult;
        try {
            fileUploadResult = await storageService.uploadFile(
                req.file.buffer.toString('base64'),
                `food-${uuid()}`
            );
            console.log('File upload result:', fileUploadResult);
        } catch (uploadError) {
            console.error('File upload error:', uploadError);
            return res.status(500).json({
                message: "Error uploading file",
                error: uploadError.message
            });
        }

        const foodItem = await foodModel.create({
            name: req.body.name,
            description: req.body.description,
            video: fileUploadResult.url,
            foodPartner: req.foodPartner._id
        });

        res.status(201).json({
            message: "Food created successfully",
            food: foodItem
        });
    } catch (error) {
        console.error('Error creating food:', error);
        res.status(500).json({
            message: "Error creating food",
            error: error.message,
            stack: error.stack
        });
    }
}

async function getFoodItems(req, res) {
    try {
        const foodItems = await foodModel.find({});
        
        // Transform video URLs to ensure they have the correct base URL
        const transformedItems = foodItems.map(item => {
            const itemObj = item.toObject();
            if (itemObj.video && !itemObj.video.startsWith('http')) {
                // If the video URL is a relative path, make it absolute
                itemObj.video = `http://localhost:5000${itemObj.video}`;
            }
            return itemObj;
        });

        res.status(200).json({
            message: "Food items fetched successfully",
            foodItems: transformedItems
        });
    } catch (error) {
        console.error('Error fetching food items:', error);
        res.status(500).json({
            message: "Error fetching food items",
            error: error.message
        });
    }
}


async function likeFood(req, res) {
    const { foodId } = req.body;
    const user = req.user;

    const isAlreadyLiked = await likeModel.findOne({
        user: user._id,
        food: foodId
    })

    if (isAlreadyLiked) {
        await likeModel.deleteOne({
            user: user._id,
            food: foodId
        })

        await foodModel.findByIdAndUpdate(foodId, {
            $inc: { likeCount: -1 }
        })

        return res.status(200).json({
            message: "Food unliked successfully"
        })
    }

    const like = await likeModel.create({
        user: user._id,
        food: foodId
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { likeCount: 1 }
    })

    res.status(201).json({
        message: "Food liked successfully",
        like
    })

}

async function saveFood(req, res) {

    const { foodId } = req.body;
    const user = req.user;

    const isAlreadySaved = await saveModel.findOne({
        user: user._id,
        food: foodId
    })

    if (isAlreadySaved) {
        await saveModel.deleteOne({
            user: user._id,
            food: foodId
        })

        await foodModel.findByIdAndUpdate(foodId, {
            $inc: { savesCount: -1 }
        })

        return res.status(200).json({
            message: "Food unsaved successfully"
        })
    }

    const save = await saveModel.create({
        user: user._id,
        food: foodId
    })

    await foodModel.findByIdAndUpdate(foodId, {
        $inc: { savesCount: 1 }
    })

    res.status(201).json({
        message: "Food saved successfully",
        save
    })

}

async function getSaveFood(req, res) {

    const user = req.user;

    const savedFoods = await saveModel.find({ user: user._id }).populate('food');

    if (!savedFoods || savedFoods.length === 0) {
        return res.status(404).json({ message: "No saved foods found" });
    }

    res.status(200).json({
        message: "Saved foods retrieved successfully",
        savedFoods
    });

}


module.exports = {
    createFood,
    getFoodItems,
    likeFood,
    saveFood,
    getSaveFood
}