// Notification Template Metadata

module.exports = (sequelize, Sequelize) => {
    const psnotmda = sequelize.define("psnotmda", {
        psmdagrp: {
            type: Sequelize.STRING(10),
            defaultValue: "OMS"
            // Metadata Group - (MDAGRP: OMS - Omnisend, CUS - Customer, LIM - Limau, TLM - Telematic)
        },
        psmdafld: {
            type: Sequelize.STRING(255),
            allowNull: false,
            // Metadata Field
        },
        psmdafle: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Metadata File
        },
        psmdadsc: {
            type: Sequelize.STRING(50),
            defaultValue: ''
            // Metadata Field Description
        },
        psmdadsp: {
            type: Sequelize.STRING(40),
            allowNull: false
            // Metadata Field Display Name
        },
        psmdasts: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Metadata Field Status - YESORNO
        },
        psmdastd: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Metadata Status Date
        },
        psmdasrc: {
            type: Sequelize.STRING(10),
            defaultValue: 'LIMAU'
            // Metadata Source - MDASRC
        },
        psmdalrc: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Metadata Last Received Date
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
                    fields: ['psmdafld', 'psmdafle']
                }
            ]
        });

    return psnotmda;
};