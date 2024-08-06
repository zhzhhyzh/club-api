// Product Restock History

module.exports = (sequelize, Sequelize) => {
    const psprdrsk = sequelize.define(
        "psprdrsk",
        {
            psprdcde: {
                type: Sequelize.STRING(10),
                allowNull: false,
                // Product Code
            },
            psrskref:{
                type: Sequelize.STRING(50),
                allowNull: false
                //Product Restock Reference 
            },
            psrskinv: {
                type: Sequelize.STRING(255),
                allowNull: false
                //Invoice Number

            },
            psrskind: {
                type: Sequelize.DATE,
                allowNull: false,
                //Invoice Date
            },
            psrskven:{
                type:Sequelize.STRING(255),
                allowNull: false
                //Vendor name
            },
            psrskunp:{
                type:Sequelize.DECIMAL(15,2),
                allowNull: false
                //Unit Price
            },
            psrskqnt:{
                type: Sequelize.INTEGER,
                allowNull: false,
                //Quantity
            },
            psrskrcd:{
                type: Sequelize.DATE,
                allowNull: false
                //Received Date 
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
                    fields: ["psprdcde","psrskref"],
                },
            ],
        }
    );

    return psprdrsk;
};
