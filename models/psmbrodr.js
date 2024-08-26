// Member Order

module.exports = (sequelize, Sequelize) => {
  const psmbrodr = sequelize.define("psmbrodr", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psordtrf: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Transaction Reference Number - Loyalty
    },
    psordref: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Order Reference Number - POS
    },
    psextref: {
      type: Sequelize.STRING(100),
      defaultValue: ""
      // External Reference Number - Bank
    },
    psodramt: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - Sub Total
    },
    psodroa1: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - Net Total
    },
    psodroa2: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - Service Charge
    },
    psodroa3: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - Adjustment
    },
    psodroa4: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - MISC Amount (Reserve Field)
    },
    psodroa5: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Amount - MISC Amount (Reserve Field)
    },
    psodrds1: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Discounted Amount - Voucher Discount
    },
    psodrds2: {
      type: Sequelize.DECIMAL(25, 5),
      defaultValue: 0
      // Order Discounted Amount - MISC Discount
    },
    psvchref: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Order Redeemed Voucher
    },
    psodrsts: {
      type: Sequelize.STRING(10),
      defaultValue: 'C',
      // Order Status - (ODRSTS: C - Completed, V - Voided)
    },
    psodrpts: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Order Points Earned
    },
    psodrpyt: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Payment Type - Cash or Card
    },
    psodrcrt: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Card Type - VISA / MASTER / AMEX / EWALLET
    },
    psodrern: {
      type: Sequelize.STRING,
      defaultValue: ""
      // Earning Remarks
    },
    psodrept: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0
      // Order Points Earned as Extra
    },
    pscamcde: {
      type: Sequelize.STRING(25),
      defaultValue: ""
      // Order Earning Code
    },
    psentsqn: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Order Earning Sequence
    },
    psodrtie: {
      type: Sequelize.STRING(25),
      allowNull: false
      // Member Tier
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psordtrf', 'psordref']
        }
      ]
    });

  return psmbrodr;
};