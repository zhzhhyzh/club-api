// i2go Quotation File

module.exports = (sequelize, Sequelize) => {
  const igquomas = sequelize.define(
    "igquomas",
    {
      igquouid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Quotation UUID
      },
      igpluuid: {
        type: Sequelize.STRING(50),
        // Policy UUID (i2go Policy UUID)
      },
      igcfuuid: {
        type: Sequelize.STRING(50),
        // Customer UUID (i2go BP UUID)
      },
      igquonum: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Quotation No
      },
      igquoprm: {
        type: Sequelize.DECIMAL(15, 2),
        defaultValue: 0
        // Quotation Premium
      },
      igquopmd: {
        type: Sequelize.STRING(10),
        // Payment Scheme (Yearly or Monthly)
      },
      igquortp: {
        type: Sequelize.DECIMAL(15, 2),
        defaultValue: 0
        // Road Tax Premium
      },
      igquosts: {
        type: Sequelize.STRING(50),
        // Quotation Status
      },
      // igquorte: {
      //   type: Sequelize.DATE,
      //   // Road Tax Expiry Date
      // },
      igquoqsd: {
        type: Sequelize.DATE,
        // Quotation Start Date
      },
      igquoqed: {
        type: Sequelize.DATE,
        // Quotation End Date
      },
      crtuser: {
        type: Sequelize.STRING(255),
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255),
        // Maintenance User
      },
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["igpluuid", "igquouid"],
        },
      ],
    }
  );

  return igquomas;
};
