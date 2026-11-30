import userModel from '../models/user-model.js';

const requireSelfOrAdmin = async (req, res, next) => {
    try {
        const currentUser = await userModel.findById(req.user.id);

        if (!currentUser) {
            return res.status(401).json({
                message: 'Authenticated user not found.'
            });
        }

        if (currentUser.role === 'admin' || req.user.id === req.params.id) {
            return next();
        }

        return res.status(403).json({
            message: 'Access denied. You must be the owner or an admin to perform this action.'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Unable to verify user authorization.'
        });
    }
};

export default requireSelfOrAdmin;