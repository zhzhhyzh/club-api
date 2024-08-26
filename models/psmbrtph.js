// Member Wallet Topup History

module.exports = (sequelize, Sequelize) => {
  const psmbrtph = sequelize.define("psmbrtph", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pswltref: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Wallet Reference
    },
    pstphref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Topup Reference
    },
    pstrnscd: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Topup Transaction Code
    },
    pstphamt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0.00
      // Topup Amount
    },
    pstphpmt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0.00
      // Topup Amount Paid
    },
    pstphmtd: {
      type: Sequelize.STRING(10),
      defaultValue: "CSH"
      // Topup Payment Method (PMTMTD: CASH - Cash, TRNF - Transfer, CARD - Card Payment, QRPY - QR Payment, EWLT - EWallet)
    },
    pstphdoc: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Topup Document
    },
    pstphsts: {
      type: Sequelize.STRING(10),
      defaultValue: "C"
      // Topup Status (C - Completed, R - Reversed)
    },
    pswlhstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Wallet Status Date
    },
    pstphpic: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Topup Person in Charge (Cashier Name)
    },
    pstphdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Topup Date
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pswltref', 'pstphref']
        }
      ]
    });

  return psmbrtph;
};