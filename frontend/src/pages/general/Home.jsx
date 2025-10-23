import React, { useEffect, useState } from 'react'
import '../../styles/reels.css'
import api from '../../config/api';
import ReelFeed from '../../components/ReelFeed'
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const [videos, setVideos] = useState([])
    const [isLoggedIn, setIsLoggedIn] = useState(false)
    const navigate = useNavigate();

    // Check login status
    useEffect(() => {
        api.get("/api/auth/check")
            .then(() => {
                setIsLoggedIn(true);
            })
            .catch(() => {
                setIsLoggedIn(false);
            });
    }, []);

    useEffect(() => {
        if (!isLoggedIn) {
            return; // Don't fetch videos if not logged in
        }
        
        api.get("/api/food")
            .then(response => {
                console.log(response.data);
                setVideos(response.data.foodItems)
            })
            .catch((error) => {
                if (error.response && error.response.status === 401) {
                    setIsLoggedIn(false);
                }
            })
    }, [])

    const handleLogin = () => {
        navigate('/user/login');
    };

    if (!isLoggedIn) {
        return (
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                gap: '20px',
                padding: '20px',
                textAlign: 'center'
            }}>
                <h2>Please login to view food videos</h2>
                <button onClick={handleLogin} style={{
                    padding: '10px 20px',
                    fontSize: '16px',
                    backgroundColor: '#ff4d4d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                }}>
                    Login to Continue
                </button>
            </div>
        );
    }

    // Using local refs within ReelFeed; keeping map here for dependency parity if needed

    async function likeVideo(item) {

        const response = await axios.post("http://localhost:3000/api/food/like", { foodId: item._id }, {withCredentials: true})

        if(response.data.like){
            console.log("Video liked");
            setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: v.likeCount + 1 } : v))
        }else{
            console.log("Video unliked");
            setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, likeCount: v.likeCount - 1 } : v))
        }
        
    }

    async function saveVideo(item) {
        const response = await axios.post("http://localhost:3000/api/food/save", { foodId: item._id }, { withCredentials: true })
        
        if(response.data.save){
            setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, savesCount: v.savesCount + 1 } : v))
        }else{
            setVideos((prev) => prev.map((v) => v._id === item._id ? { ...v, savesCount: v.savesCount - 1 } : v))
        }
    }

    return (
        <ReelFeed
            items={videos}
            onLike={likeVideo}
            onSave={saveVideo}
            emptyMessage="No videos available."
        />
    )
}

export default Home