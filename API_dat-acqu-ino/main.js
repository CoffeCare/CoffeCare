// importa as bibliotecas necessárias
const serialport = require('serialport');
const express = require('express');
const mysql = require('mysql2');

// constantes para configurações
const SERIAL_BAUD_RATE = 9600;
const SERVIDOR_PORTA = 3300;
const SENSOR_REAL = 1;                 // sensor ligado ao Arduino
const SENSORES_SIMULADOS = [2, 3, 4];  // sensores gerados com Math.random
const INTERVALO_SIMULACAO_MS = 10000;
const MAX_VALORES_EM_MEMORIA = 200;    // evita o array crescer sem parar

const PARAMETROS_ALERTA = {
    atencaoBaixa: 45,
    criticoBaixa: 35,
    atencaoAlta: 55,
    criticoAlta: 65
};

// habilita ou desabilita a inserção de dados no banco de dados
const HABILITAR_OPERACAO_INSERIR = true;

// conexão com o banco de dados MySQL
const poolBancoDados = mysql.createPool(
    {
        host: '10.18.32.77',
        user: 'coffeecare_vm',
        password: 'Urubu100&',
        database: 'coffeeCare',
        port: 3307
    }
).promise();

// classifica a umidade em um tipo de alerta (ou null se estiver normal)
const classificarAlerta = (umidade) => {
    if (umidade < PARAMETROS_ALERTA.criticoBaixa) return 'Umidade Crítica Baixa';
    if (umidade < PARAMETROS_ALERTA.atencaoBaixa) return 'Atenção Umidade Baixa';
    if (umidade > PARAMETROS_ALERTA.criticoAlta) return 'Umidade Crítica Alta';
    if (umidade > PARAMETROS_ALERTA.atencaoAlta) return 'Atenção Umidade Alta';
    return null;
};

// guarda o valor em memória (limitado aos últimos N valores)
const guardarEmMemoria = (valoresSensorUmidade, valor) => {
    valoresSensorUmidade.push(valor);
    if (valoresSensorUmidade.length > MAX_VALORES_EM_MEMORIA) {
        valoresSensorUmidade.shift();
    }
};

// insere a medição (e o alerta, se houver) no banco de dados
const registrarMedicao = async (idSensor, umidade) => {
    if (!HABILITAR_OPERACAO_INSERIR) return;

    try {
        const [resultado] = await poolBancoDados.execute(
            'INSERT INTO medicao (sensor_umidade, fk_sensor) VALUES (?, ?)',
            [umidade, idSensor]
        );

        const tipoAlerta = classificarAlerta(umidade);
        if (tipoAlerta) {
            await poolBancoDados.execute(
                'INSERT INTO alerta (tipo_alerta, fk_medicao) VALUES (?, ?)',
                [tipoAlerta, resultado.insertId]
            );
        }
    } catch (erro) {
        console.error(`Erro ao inserir sensor ${idSensor}:`, erro.message);
    }
};

// função para comunicação serial (sensor real)
const serial = async (valoresSensorUmidade) => {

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
        console.log(`Sensor-${SENSOR_REAL} (real): ${data}`);

        const sensorUmidade = parseFloat(data.split(';')[0]);
        if (Number.isNaN(sensorUmidade)) return; // ignora leitura inválida

        guardarEmMemoria(valoresSensorUmidade, sensorUmidade);
        await registrarMedicao(SENSOR_REAL, sensorUmidade);
    });

    // evento para lidar com erros na comunicação serial
    arduino.on('error', (mensagem) => {
        console.error(`Erro no arduino (Mensagem: ${mensagem})`);
    });
};

// função para simular sensores com valores aleatórios
// lê SENSORES_SIMULADOS a cada ciclo, então mudanças no array valem na hora
const simular = (valoresSensorUmidade) => {

    setInterval(async () => {
        for (const idSensor of SENSORES_SIMULADOS) {
            // valor entre 10 e 100, com 2 casas decimais (respeita a constraint chk_umidade_solo)
            const sensorUmidade = parseFloat((Math.random() * 90 + 10).toFixed(2));

            guardarEmMemoria(valoresSensorUmidade, sensorUmidade);
            await registrarMedicao(idSensor, sensorUmidade);

            console.log(`Sensor-${idSensor} (simulado): ${sensorUmidade.toFixed(1)}%`);
        }

        // retenção: mantém apenas os últimos 60 minutos de leituras
        if (HABILITAR_OPERACAO_INSERIR) {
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
        }
    }, INTERVALO_SIMULACAO_MS);
};

// função para criar e configurar o servidor web
const servidor = (valoresSensorUmidade) => {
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

    // endpoint da API
    app.get('/sensores/umidade', (_, response) => {
        return response.json(valoresSensorUmidade);
    });
};

// função principal assíncrona para iniciar serial, simulação e servidor web
(async () => {
    const valoresSensorUmidade = [];

    // sensores 2, 3 e 4 sempre simulados
    simular(valoresSensorUmidade);

    // sensor 1 vem do Arduino; se não for encontrado, também é simulado
    try {
        await serial(valoresSensorUmidade);
    } catch (erro) {
        console.log(`${erro.message}. Simulando também o sensor ${SENSOR_REAL}.`);
        SENSORES_SIMULADOS.unshift(SENSOR_REAL);
    }

    // inicia o servidor web
    servidor(valoresSensorUmidade);
})();