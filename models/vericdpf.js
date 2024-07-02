// Back Office User Table

module.exports = (sequelize, Sequelize) => {
    const vericdpf = sequelize.define("vericdpf", {
        type: {
            type: Sequelize.STRING(3),
            allowNull: false
        },
        code: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        cfcifno: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        attempts: {
            type: Sequelize.INTEGER,
            defaultValue: 1
        },
        used: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['type', 'cfcifno']
                }
            ]
        });

    return vericdpf;
};