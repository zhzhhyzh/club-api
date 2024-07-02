// Notification Segment Parameter

module.exports = (sequelize, Sequelize) => {
    const psnotsgp = sequelize.define("psnotsgp", {
        pssegcde: {
            type: Sequelize.STRING(25),
            allowNull: false
            // Segment Code
        },
        pssegdsc: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Segment Description
        },
        psseglds: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Segment Local Description
        },
        pssegsts: {
            type: Sequelize.STRING(1),
            defaultValue: "Y"
            // Segment Status (YESORNO)
        },
        crtuser: {
            type: Sequelize.STRING(255)
            // Creation User
        },
        mntuser: {
            type: Sequelize.STRING(255)
            // Maintenance User
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['pssegcde', 'pssegsts']
                }
            ]
        });

    return psnotsgp;
};