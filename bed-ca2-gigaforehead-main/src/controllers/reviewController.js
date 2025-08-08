const model = require("../models/reviewModel");

// ##############################################################
// CONTROLLER: Create New Review
// ##############################################################
module.exports.createReview = (req, res) => {
  if (
    req.body.title === undefined ||
    req.body.content === undefined ||
    req.body.rating === undefined ||
    res.locals.userId === undefined
  ) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }

  const data = {
    user_id: res.locals.userId,
    title: req.body.title,
    content: req.body.content,
    rating: req.body.rating,
  };

  const callback = (error, result) => {
    if (error) {
      console.error("DB insert error:", error);
      return res.sendStatus(500);
    }

    res.status(201).json({
      message: "Review submitted successfully!",
      id: result.insertId,
      ...data,
    });
  };

  model.createReview(data, callback);
};



// ##############################################################
// CONTROLLER: Get All Reviews
// ##############################################################
module.exports.getAllReviews = (req, res) => {
    const callback = (error, results) => {
        if (error) return res.sendStatus(500);

        res.status(200).json(results);
    };

    model.getAllReviews(callback);
};
