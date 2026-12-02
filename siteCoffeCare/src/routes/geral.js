var express = require("express");
var router = express.Router();

var geralController = require("../controllers/geralController");

router.get("/medidas", function (req, res) {
    geralController.listarMedidas(req, res);
});

router.get("/alertas", function (req, res) {
    geralController.listarAlertas(req, res);
});

module.exports = router;
