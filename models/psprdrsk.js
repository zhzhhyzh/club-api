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
            psrskcrd:{
                type: Sequelize.DATE,
                allowNull: false
                //Received Date 
            },

            crtusr: {
                type: Sequelize.STRING(25),
                // Creation User
            },
            mntusr: {
                type: Sequelize.STRING(25),
                // Last Maint User
            },
        },
        { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ["psprdcde"],
                },
            ],
        }
    );

    return psprdrsk;
};
