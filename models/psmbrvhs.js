// Member Vouchers Claim History

module.exports = (sequelize, Sequelize) => {
  const psmbrvhs = sequelize.define("psmbrvhs", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psvchcde: {
      type: Sequelize.STRING(35),
      allowNull: false,
      // Voucher Code
    },
    psvchcld: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Claimed Date
    },
    psvchref: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Voucher Reference
    },
    psvchsts: {
      type: Sequelize.STRING(1),
      defaultValue: "I"
      // Voucher Status, VOUSTS: R - Redeemed, V - Voided, P - Pending, I - Issued
    },
    psvchstd: {
      type: Sequelize.DATE
      // Status Change Date
    },
    psvchorf: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Order Reference
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psvchcde']
        }
      ]
    });

  return psmbrvhs;
};