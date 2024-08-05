// Product Image

module.exports = (sequelize, Sequelize) => {
    const psprdimg = sequelize.define(
        "psprdimg",
        {
            psprdcde: {
                type: Sequelize.STRING(10),
                allowNull: false,
                // Product Code
            },
            psdocfnm: {
                type: Sequelize.STRING(255),
                allowNull: false,
                //Document filename
            },
            psimgsqn: {
                type: Sequelize.INTEGER,
                //Image sequence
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
                    fields: ["psprdcde", "psdocfnm"],
                },
            ],
        }
    );

    return psprdimg;
};
