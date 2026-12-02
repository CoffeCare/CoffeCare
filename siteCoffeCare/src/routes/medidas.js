var express = require("express");
var router = express.Router();

var medidaController = require("../controllers/medidaController");

router.get("/umidade-media/:idTalhao", function (req, res) {
    medidaController.buscarUmidadeMedia(req, res);
});

router.get("/condicao-sensores/:idTalhao", function (req, res) {
    medidaController.buscarCondicaoSensores(req, res);
});

router.get("/irrigacao/:idTalhao", function (req, res) {
    medidaController.buscarIrrigacao(req, res);
});

router.get("/ultimas/:idTalhao", function (req, res) {
    medidaController.buscarUltimasMedidas(req, res);
});

router.get("/tempo-real/:idTalhao", function (req, res) {
    medidaController.buscarMedidasEmTempoReal(req, res);
})

module.exports = router;