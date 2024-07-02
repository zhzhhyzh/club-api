// Conversion Table

module.exports = (sequelize, Sequelize) => {
    const psconvpf = sequelize.define("psconvpf", {
        psconcde: {
            type: Sequelize.STRING(25),
            allowNull: false
            // Conversion Code
        },
        pscondsc: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Conversion Description
        },
        psconvl1: {
            type: Sequelize.STRING(15),
            allowNull: false
            // Conversion From Value
        },
        psconvl2: {
            type: Sequelize.STRING(15),
            allowNull: false
            // Conversion To Value
        },
        psconsts: {
            type: Sequelize.STRING(1),
            defaultValue: "Y"
            // Conversion Status
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psconcde']
                }
            ]
        });

    return psconvpf;
};