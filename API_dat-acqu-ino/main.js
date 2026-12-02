// importa os bibliotecas necessários
const serialport = require('serialport');
const express = require('express');
const mysql = require('mysql2');

// constantes para configurações
const SERIAL_BAUD_RATE = 9600;
const SERVIDOR_PORTA = 3300;
const SENSORES = [1, 2, 3, 4];
const INTERVALO_SIMULACAO_MS = 10000;
const SIMULAR_SENSORES = true;

const PARAMETROS_ALERTA = {
    atencaoBaixa: 45,
    criticoBaixa: 35,
    atencaoAlta: 55,
    criticoAlta: 65
};

// habilita ou desabilita a inserção de dados no banco de dados
const HABILITAR_OPERACAO_INSERIR = true;

// conexão com o banco de dados MySQL
let poolBancoDados = mysql.createPool(
    {
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'coffeeCare',
        port: 3306
    }
).promise();

// função para comunicação serial
const serial = async (
    //valoresSensorAnalogico,
    valoresSensorUmidade,
) => {

    // lista as portas seriais disponíveis e procura pelo Arduino
    const portas = await serialport.SerialPort.list();
    const portaArduino = portas.find((porta) => porta.vendorId == 2341 && porta.productId == 43);
    if (!portaArduino) {
        throw new Error('O arduino não foi encontrado em nenhuma porta serial');
    }

    // configura a porta serial com o baud rate especificado
    const arduino = new serialport.SerialPort(
        {
            path: portaArduino.path,
            baudRate: SERIAL_BAUD_RATE
        }
    );

    // evento quando a porta serial é aberta
    arduino.on('open', () => {
        console.log(`A leitura do arduino foi iniciada na porta ${portaArduino.path} utilizando Baud Rate de ${SERIAL_BAUD_RATE}`);
    });

    // processa os dados recebidos do Arduino
    arduino.pipe(new serialport.ReadlineParser({ delimiter: '\r\n' })).on('data', async (data) => {
        console.log(data);
        const valores = data.split(';');
        const sensorUmidade = parseFloat(valores[0]);

        // armazena os valores dos sensores nos arrays correspondentes
        //valoresSensorAnalogico.push(sensorUmidade);//
        valoresSensorUmidade.push(sensorUmidade);

        // insere os dados no banco de dados (se habilitado)
        if (HABILITAR_OPERACAO_INSERIR) {

            // este insert irá inserir os dados na tabela "medida"
            await poolBancoDados.execute(
                'INSERT INTO medicao (sensor_umidade, fk_sensor) VALUES (?, ?)',
                [sensorUmidade, 1]
            );

    console.log(sensorUmidade);

}

    });

// evento para lidar com erros na comunicação serial
arduino.on('error', (mensagem) => {
    console.error(`Erro no arduino (Mensagem: ${mensagem}`)
});
}

const classificarAlerta = (umidade) => {
    if (umidade < PARAMETROS_ALERTA.criticoBaixa) return 'Umidade Crítica Baixa';
    if (umidade < PARAMETROS_ALERTA.atencaoBaixa) return 'Atenção Umidade Baixa';
    if (umidade > PARAMETROS_ALERTA.criticoAlta) return 'Umidade Crítica Alta';
    if (umidade > PARAMETROS_ALERTA.atencaoAlta) return 'Atenção Umidade Alta';
    return null;
};

// função para simular vários sensores com valores aleatórios
const simular = (valoresSensorUmidade) => {

    setInterval(async () => {
        for (const idSensor of SENSORES) {
            const sensorUmidade = (Math.random() * 100) + 10;

            valoresSensorUmidade.push(sensorUmidade);

            if (HABILITAR_OPERACAO_INSERIR) {
                try {
                    const [resultado] = await poolBancoDados.execute(
                        'INSERT INTO medicao (sensor_umidade, fk_sensor) VALUES (?, ?)',
                        [sensorUmidade, idSensor]
                    );
                    const tipoAlerta = classificarAlerta(sensorUmidade);
                    if (tipoAlerta) {
                        await poolBancoDados.execute(
                            'INSERT INTO alerta (tipo_alerta, fk_medicao) VALUES (?, ?)',
                            [tipoAlerta, resultado.insertId]
                        );
                    }
                } catch (erro) {
                    console.error(`Erro ao inserir medição do sensor ${idSensor}:`, erro.message);
                }
            }

            console.log(`Sensor-${idSensor}: ${sensorUmidade}%`);
        }

        // retenção: mantém apenas os últimos 60 minutos de leituras
        try {
            await poolBancoDados.execute(
                `DELETE a FROM alerta a
                 INNER JOIN medicao m ON a.fk_medicao = m.id_medicao
                 WHERE m.data_hora < DATE_SUB(NOW(), INTERVAL 60 MINUTE)`
            );
            await poolBancoDados.execute(
                `DELETE FROM medicao
                 WHERE data_hora < DATE_SUB(NOW(), INTERVAL 60 MINUTE)`
            );
        } catch (erro) {
            console.error('Erro ao limpar leituras antigas:', erro.message);
        }
    }, INTERVALO_SIMULACAO_MS);
}

// função para criar e configurar o servidor web
const servidor = (
    valoresSensorUmidade
) => {
    const app = express();

    // configurações de requisição e resposta
    app.use((request, response, next) => {
        response.header('Access-Control-Allow-Origin', '*');
        response.header('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept');
        next();
    });

    // inicia o servidor na porta especificada
    app.listen(SERVIDOR_PORTA, () => {
        console.log(`API executada com sucesso na porta ${SERVIDOR_PORTA}`);
    });

    // define os endpoints da API para cada tipo de sensor
    //app.get('/sensores/analogico', (_, response) => {
    //return response.json(valoresSensorAnalogico);
    //});//
    app.get('/sensores/umidade', (_, response) => {
        return response.json(valoresSensorUmidade);
    });
}

// função principal assíncrona para iniciar a comunicação serial e o servidor web
(async () => {
    // arrays para armazenar os valores dos sensores
    //const valoresSensorAnalogico = [];
    const valoresSensorUmidade = [];

    if (SIMULAR_SENSORES) {
        simular(valoresSensorUmidade);
    } else {
        // inicia a comunicação serial
        try {
            await serial(
                //  valoresSensorAnalogico,
                valoresSensorUmidade
            );
        } catch (erro) {
            console.log(`${erro.message}. Ativando simulação com Math.random.`);
            simular(valoresSensorUmidade);
        }
    }

    // inicia o servidor web
    servidor(
        //valoresSensorAnalogico,
        valoresSensorUmidade
    );
})();
