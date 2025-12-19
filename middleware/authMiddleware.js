// middleware/authMiddleware.js - AVEC LOGS
import jwt from "jsonwebtoken";

export const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;
    
    console.log('🔐 [authMiddleware] URL:', req.url);
    console.log('🔐 [authMiddleware] Token header:', token ? 'Present' : 'Missing');
    
    if (!token) {
        console.log('❌ [authMiddleware] No token provided');
        return res.status(401).json({ message: "No token provided" });
    }

    console.log('🔐 [authMiddleware] Token format:', token.startsWith('Bearer ') ? 'Bearer' : 'Plain');
    
    // Extraire le token (supporte Bearer token ou juste token)
    const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    
    console.log('🔐 [authMiddleware] Token to verify:', actualToken.substring(0, 20) + '...');

    try {
        const decoded = jwt.verify(actualToken, "SECRET123");
        console.log('✅ [authMiddleware] Token VALID');
        console.log('✅ [authMiddleware] User:', {
            id: decoded.id,
            role: decoded.role,
            email: decoded.email
        });
        
        req.user = decoded;
        next();
    } catch (error) {
        console.log('❌ [authMiddleware] Token INVALID:', error.message);
        return res.status(401).json({ message: "Invalid token" });
    }
};