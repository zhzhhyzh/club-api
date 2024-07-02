// i2go Transaction File

module.exports = (sequelize, Sequelize) => {
  const igtrnmas = sequelize.define(
    "igtrnmas",
    {
      igpluuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy UUID (i2go Policy UUID)
      },
      igtrnuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Transaction UUID
      },
      igtrnamt: {
        type: Sequelize.DECIMAL(15, 2),
        defaultValue: 0
        // Transaction Amount
      },
      igtrnsts: {
        type: Sequelize.STRING(10),
        // Transaction Status
      },
      igtrnpdt: {
        type: Sequelize.DATE,
        // Payment Date
      },
      igtrngtw: {
        type: Sequelize.STRING(20),
        // Payment Gateway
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
          fields: ["igpluuid", "igtrnuid"],
        },
      ],
    }
  );

  return igtrnmas;
};
