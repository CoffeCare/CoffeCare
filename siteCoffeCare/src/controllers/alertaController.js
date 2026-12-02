var alertaModel = require("../models/alertaModel");

function listar(req, res) {
    var idTalhao = req.params.idTalhao;

    alertaModel.listar(idTalhao)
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
