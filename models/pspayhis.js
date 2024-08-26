// Payment File

module.exports = (sequelize, Sequelize) => {
  const pspayhis = sequelize.define("pspayhis", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member UID
    },
    pspayref: {
      type: Sequelize.STRING(50),
      allowNull: false,
      // Payment Reference
    },
    psrsvref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Reservation Reference
    },
    pspgwref: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Payment Gateway Reference
    },
    pspayamt: {
      type: Sequelize.DECIMAL(25, 5),
      allowNull: false
      // Payment Amount
    },
    pspaymtd: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Payment Type (PAYMTD: CSH - Cash, BNK - Bank Transfer, VISA - Visa Card, MAST - Master Card, AMEX - American Express)
    },
    pspayacc: {
      type: Sequelize.STRING(50),
      defaultValue: "",
      // Payment Account Number
    },
    pspaybnm: {
      type: Sequelize.STRING(50),
      defaultValue: "",
      // Payment Account Name (Bank Name)
    },
    pspaysts: {
      type: Sequelize.STRING(20),
      defaultValue: "PENDING"
      // Payment Status (PAYSTS: PENDING - Pending, SUCCESS - Success, FAIL - FAILED, REFUND - REFUNDED)
    },
    pspaystd: {
      type: Sequelize.DATE,
      // Payment Status Date
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pspayref', 'psrsvref']
        }
      ]
    });

  return pspayhis;
};