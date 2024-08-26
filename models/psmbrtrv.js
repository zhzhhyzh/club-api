// Member Voucher Transaction History

module.exports = (sequelize, Sequelize) => {
  const psmbrtrv = sequelize.define("psmbrtrv", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psordref: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Order Reference Number
    },
    psvchref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Voucher Reference Number
    },
    psvchamt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0.00
      // Voucher Amount
    },
    psvchcde: {
      type: Sequelize.STRING(25),
      // Voucher Code
    },
    psvchsts: {
      type: Sequelize.STRING(1),
      defaultValue: "I"
      // Voucher Status, VOUIST: I - Issued, V - Voided, P - Pending, R - Reissued, C - Redeemed
    },
    pstrvpts: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Point Spent
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psordref', 'psvchref']
        }
      ]
    });

  return psmbrtrv;
};