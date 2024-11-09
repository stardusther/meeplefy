// UserAvatar.js is a reusable component that generates an avatar with a random background color if no image is provided.
// It also displays the first letter of the user's name if no image is provided.

import React, { useState, useEffect } from 'react';
import { Avatar } from '@mui/material';

// Generates a random color for the avatar background
const generateRandomColor = () => {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
};

const UserAvatar = ({ imageUrl, userName, size = 40 }) => {
    const [avatarColor, setAvatarColor] = useState('#ccc'); // Default color


    useEffect(() => {
        if (!imageUrl) {
            // Generates a random color if no image is provided
            setAvatarColor(generateRandomColor());
        }
    }, [imageUrl]);

    return (
        <Avatar
            src={imageUrl || undefined} // If no image is provided, set src to undefined
            alt="Avatar"
            sx={{
                width: size,
                height: size,
                bgcolor: imageUrl ? 'transparent' : avatarColor, // Creates a background color if no image is provided
                fontSize: size / 2, // Adjusts the font size based on the avatar size
            }}
        >
            {/* If no image is provided, uses the first letter of the user's name */}
            {!imageUrl && userName ? userName[0] : ''}
        </Avatar>
    );
};

export default UserAvatar;
