// Tier Paramater

module.exports = (sequelize, Sequelize) => {
    const pstiepar = sequelize.define("pstiepar", {
        pstiecde: {
            type: Sequelize.STRING(25),
            allowNull: false,
            unique: 'unique_key'
            // Tier Code
        },
        pstiedsc: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Tier Code Description
        },
        pstields: {
            type: Sequelize.STRING(255),
            defaultValue: ''
            // Tier Code Local Description
        },
        pstiesqn: {
            type: Sequelize.INTEGER,
            allowNull: false,
            //Tier Sequence Number
        },
        pstievfq: {
            type: Sequelize.INTEGER,
            // Tier Validity Frequency
        },
        pstievtm: {
            type: Sequelize.STRING(10),
            // Tier Validity Term
        },
        pstiembf: {
            type: Sequelize.DECIMAL(15, 2),
            // Tier Membership Fee
        },
        pstiembt: {
            type: Sequelize.STRING(10),
            // Tier Membership Fee Type (FEETYPE)
        },
        pstiernf: {
            type: Sequelize.DECIMAL(15, 2),
            // Tier Renewal Fee
        },
        pstierft: {
            type: Sequelize.STRING(10),
            // Tier Renewal Fee Type(FEETYPE)
        },
        pstiefew: {
            type: Sequelize.DECIMAL(15, 5),
            // Fee % to eWallet
        },
        pscrdfce: {
            type: Sequelize.STRING(255),
            // Card face
        },
        pstieacc: {
            type: Sequelize.DECIMAL(15, 2),
            // Tier up Spending Amount
        },
        pstiests: {
            type: Sequelize.STRING(10),
            defaultValue: "Y"
            // Tier Status (YESORNO)
        },
        pstiestd: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Tier Status Date
        },
        pstiecon: {
            type: Sequelize.STRING(1),
            // Choose Own Number (YESORNO)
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
                    fields: ['psvchcde']
                }
            ]
        });

    return pstiepar;
};