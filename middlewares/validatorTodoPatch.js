const joi = require('joi');

const updateTodoSchema = joi.object({
    task : joi.string().min(3).max(100),
    completed : joi.boolean()
}).min(1); // At least one field is required

const validationTodoPatch = (req, res, next) => {
    const { error } = updateTodoSchema.validate(req.body);

    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    next();
};

module.exports = validationTodoPatch;

