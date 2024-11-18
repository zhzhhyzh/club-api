// Order Master

module.exports = (sequelize, Sequelize) => {
  const psodrmas = sequelize.define("psodrmas", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psodrref: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Order Reference
    },
    psodrnum: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Order Number
    },
    psodrtyp: {
      type: Sequelize.STRING(10),
      defaultValue: "N"
      // Order Type (ODRTYPE: N - Normal Order, M - Membership order, P - Pass Order, U - Plan Upgrade Order)
    },
    psodramt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Order Amount - Payment Amount
    },
    psodrgmt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Order Amount - Gross Amount (Before Deduct Anything and Before Tax)
    },
    psodrsst: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Sales & Service Tax Amount
    },
    psodrssr: {
      type: Sequelize.DECIMAL(15, 5),
      defaultValue: 0
      // SST Rate
    },
    psodrstx: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Service Tax Amount
    },
    psodrstr: {
      type: Sequelize.DECIMAL(15, 5),
      defaultValue: 0
      // Service Tax Rate
    },
    psodrdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Order Date
    },
    psodrdsa: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Discounted Amount
    },
    psodrprf: {
      type: Sequelize.STRING(255),
      defaultValue: 0
      // Promo Code Reference
    },
    psodrpda: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Promo Code Discount Amount
    },
    psodrmds: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Member Discount Amount
    },
    psodrpmt: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Amount Paid
    },
    psodrpmd: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Payment Method (PMTMTD: CASH - Cash, TRNF - Transfer, CARD - Card Payment, QRPY - QR Payment, EWLT - EWallet)
    },
    psdocnme: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Payment Reference Document
    },
    psodrsts: {
      type: Sequelize.STRING(10),
      defaultValue: 'PPY',
      // Order Status - (APRV: PPY - Pending Payment, PEN - Pending Approval, REJ - Rejected, APV - Approved)
    },
    psodrstd: {
      type: Sequelize.DATE,
      defaultValue: new Date(),
      // Order Status Date
    },
    pswltref: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Order Wallet ID (If Method is Wallet)
    },
    psodrrcp: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Generated Receipt
    },
    psodrerf: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Order External Reference
    },
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psodrref', 'psodrnum']
        }
      ]
    });

  return psodrmas;
};