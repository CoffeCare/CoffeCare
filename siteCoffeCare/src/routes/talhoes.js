var express = require("express");
var router = express.Router();

var talhaoController = require("../controllers/talhaoController");

router.get("/", function (req, res) {
    talhaoController.listar(req, res);
});

module.exports = router;
