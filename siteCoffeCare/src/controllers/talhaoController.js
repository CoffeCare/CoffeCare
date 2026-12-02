var talhaoModel = require("../models/talhaoModel");

function listar(req, res) {
    talhaoModel.listar()
        .then((resultado) => {
            res.status(200).json(resultado);
        })
        .catch((erro) => {
            console.log(erro);
            res.status(500).json(erro);
        });
}

module.exports = {
    listar
}
