// Payment Method Parameter

module.exports = (sequelize, Sequelize) => {
    const pspympar = sequelize.define(
        "pspympar",
        {
            pspymcde: {
                type: Sequelize.STRING(10),
                allowNull: false,
                // Payment Method Code
            },
            pspymdsc: {
                type: Sequelize.STRING(255),
                allowNull: false,
                // Payment Method Description
            },
            pspymlds: {
                type: Sequelize.STRING(255),
                // Payment Method Local Description
            },
            pspymmin: {
                type: Sequelize.DECIMAL(15, 2),
                default: 0
                //Minimum Spent
            },
            pspymchg: {
                type: Sequelize.DECIMAL(10, 2),
                default: 0
                // service charge
            },
            pspymrcp: {
                type: Sequelize.STRING(10),
                defaultValue: 'Y'
                //Proof of payment required gentyp-yesorno
            },

            crtusr: {
                type: Sequelize.STRING(255),
                // Creation User
            },
            mntusr: {
                type: Sequelize.STRING(255),
                // Last Maint User
            },
        },
        { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ["pspymcde"],
                },
            ],
        }
    );

    return pspympar;
};
