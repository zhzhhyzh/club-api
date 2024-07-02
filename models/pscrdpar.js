// pscrdpar - Card Parameter

module.exports = (sequelize, Sequelize) => {
    const pscrdpar = sequelize.define("pscrdpar", {
    pscrdcde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        unique: 'unique_key'
        // Card Code
    },
    pscrdtyp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultvalue: "L"
        // Card Type, Default L
    },
    pscrddsc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: 'unique_key'
        // Card Description
    },
    pscrdlds: {
        type: Sequelize.STRING(255),
        defaultvalue: ""
        // Card Local Description
    },
    pscrdlyo: {
        type: Sequelize.TEXT,
        allowNull: false
        // Card Layout Design File Name
    },
    pscrdext: {
        type: Sequelize.STRING(10),
        defaultvalue: "U"
        // Card Expiry Type, Default U
    },
    pscrdexv: {
        type: Sequelize.STRING(50),
        defaultvalue: 0
        // Card Expiry Value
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
            fields: [
              'pscrdcde',
              'pscrddsc',
            ]

        }
    ]
});

return pscrdpar;

}