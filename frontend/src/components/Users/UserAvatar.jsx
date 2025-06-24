import { Avatar } from '@mui/material';

// Function to generate a consistent color based on the user's unique identifier
const generateColorFromString = (string) => {
    let hash = 0;
    for (let i = 0; i < string.length; i++) {
        hash = string.charCodeAt(i) + ((hash << 5) - hash); // Generate hash
    }
    // Convert the hash to a hex color
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + value.toString(16)).slice(-2);
    }
    return color;
};

const UserAvatar = ({ imageUrl, userName, userIdentifier, size = 40 }) => {
    // Generate a color based on the unique identifier (e.g., email or username)
    const avatarColor = generateColorFromString(userIdentifier);

    return (
        <Avatar
            src={imageUrl || undefined} // If there is an image URL, use it
            alt="Avatar"
            sx={{
                width: size,
                height: size,
                bgcolor: imageUrl ? 'transparent' : avatarColor, // Apply the generated color if there's no image
                fontSize: size / 2, // Adjust font size based on avatar size
                color: imageUrl ? 'inherit' : 'white',
            }}
        >
            {/* Show the first letter of the user's name if there is no image */}
            {!imageUrl && userName ? userName[0].toUpperCase() : ''}
        </Avatar>
    );
};

export default UserAvatar;
