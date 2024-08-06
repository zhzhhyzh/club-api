// Product Parameter

module.exports = (sequelize, Sequelize) => {
    const psprdpar = sequelize.define(
        "psprdpar",
        {
            psprdcde: {
                type: Sequelize.STRING(10),
                allowNull: false,
                // Product Code
            },
            psprdref: {
                type: Sequelize.STRING(255),
                allowNull: false,
                //Product SKU
            },
            psprdnme: {
                type: Sequelize.STRING(255),
                allowNull: false,
                //Product Name
            },
            psprddsc: {
                type: Sequelize.STRING(255),
                allowNull: false,
                // Product Description
            },
            psprdlds: {
                type: Sequelize.STRING(255),
                // Product Local Description
            },
            psprdcat: {
                type: Sequelize.STRING(10),
                allowNull: false,
                //Product category, GENTYP KIV
            },
            psprdgrp: {
                type: Sequelize.STRING(10),
                allowNull: false
                //Product Group, Gentyp KIV
            },
            psprdbrn: {
                type: Sequelize.STRING(255),
                allowNull: false
                //Product Brand
            },
            psprdmcn: {
                type: Sequelize.STRING(10),
                allowNull: false
                //Product Manufactured Country, gentyp - CNTRY
            },
            psprdven: {
                type: Sequelize.STRING(255),
                allowNull: false
                //Product Vendor
            },
            psprdlic: {
                type: Sequelize.STRING(255),
                allowNull: false
                //Product License
            },

            psprdsts: {
                type: Sequelize.STRING(10),
                Default: 'Y'
                // Product Status, GENTYP - YESORNO
            },
            psprdast: {
                type: Sequelize.INTEGER,
                //Available Stock
            },
            psprdrst: {
                type: Sequelize.INTEGER,
                //Restock Level
            },

            psprdbpc: {
                type: Sequelize.DECIMAL(15, 2),
                allowNull: false,
                //Base Price
            },
            psprdprc: {
                type: Sequelize.DECIMAL(15, 2),

                //Selling Price, if null then default to base price
            },
            psprddst: {
                type: Sequelize.STRING(10),
                // Discount Type, GENTYP - KIV
            },
            psprddsv: {
                type: Sequelize.DECIMAL(15, 2),

                //Discount value
            },
            psprdtyp: {
                type: Sequelize.STRING(10),
                // Product Type, GENTYP - KIV
            },
            psprdrmk: {
                type: Sequelize.TEXT,
                //Product Remark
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
                    fields: ["psprdcde", "psprdref"],
                },
            ],
        }
    );

    return psprdpar;
};
