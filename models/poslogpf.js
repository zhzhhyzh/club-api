// POS Logging File

module.exports = (sequelize, Sequelize) => {
    const poslogpf = sequelize.define("poslogpf", {
        reference: {
            type: Sequelize.STRING(100),
            allowNull: false
            // Reference Number 1 - Caller Reference
        },
        api: {
            type: Sequelize.STRING(255),
            allowNull: false
            // API
        },
        data: {
            type: Sequelize.TEXT,
            allowNull: false
            // Incoming/Outgoing Data
        },
        type: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Request Type - RQTYPE: INC - Incoming, OUT - Outgoing
        },
        caller: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Entity
        },
        status: {
            type: Sequelize.STRING(15),
            defaultValue: ""
            // Status
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['reference', 'api']
                }
            ]
        });

    return poslogpf;
};