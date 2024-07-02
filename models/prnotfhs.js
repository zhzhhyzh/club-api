// Notification Delivery File - Fail History

module.exports = (sequelize, Sequelize) => {
    const prnotfhs = sequelize.define("prnotfhs", {
        prnotref: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Reference Number
        },
        prnotfmg: {
            type: Sequelize.TEXT,
            allowNull: false
            // Notification Failed Error Message
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['prnotref']
                }
            ]
        });

    return prnotfhs;
};