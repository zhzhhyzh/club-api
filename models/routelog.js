// Routing Log

module.exports = (sequelize, Sequelize) => {
    const routelog = sequelize.define("routelog", {
        logrefnm: {
            type: Sequelize.STRING(50)
            // Log Reference Number
        },
        logapiou: {
            type: Sequelize.STRING(255),
            // Log API Domain
        },
        logapinm: {
            type: Sequelize.STRING(255),
            // Log API Path
        },
        logerrcd: {
            type: Sequelize.STRING(255),
            // Log Error Code
        },
        logerrds: {
            type: Sequelize.TEXT,
            // Log Error Description
        },
        logincom: {
            type: Sequelize.TEXT
            // Log Incoming Data
        },
        logoutgg: {
            type: Sequelize.TEXT
            // Log Outgoing Data
        },
        logcallr: {
            type: Sequelize.STRING(100),
            // API Caller
        },
        logparty: {
            type: Sequelize.STRING(10),
            // API Party (VPARTY: T - Telematic, P - Policy, C - ChatBot, O - Others)
        },
        logctype: {
            type: Sequelize.STRING(10),
            defaultValue: ""
            // API Call Type (CALLTYPE: T - Trigger, C - Call)
        },
        logstats: {
            type: Sequelize.STRING(10),
            defaultValue: ""
            // Log Status
        },
        logcdate: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // API Call Date
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['logrefnm', 'logparty', 'logcdate']
                }
            ]
        });

    return routelog;
};