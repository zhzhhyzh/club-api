// Member Transaction

module.exports = (sequelize, Sequelize) => {
  const psmbrspt = sequelize.define("psmbrspt", {
    psmbruid: {
      type: Sequelize.STRING(25),
      allowNull: false,
      // Member ID
    },
    psodrref: {
      type: Sequelize.STRING(50),
      // Transaction Reference
    },
    pssptsts: {
      type: Sequelize.STRING(10),
      defaultValue: "C"
      // Payment Status ( General Code - TRXSTS )
    },
    pssptstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Payment Status Date
    },
    psodrdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Order Date
    },
    psodramt: {
      type: Sequelize.DECIMAL(15, 2),
      allowNull: false,
      // Transaction Amount
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psodrref']
        }
      ]
    });

  return psmbrspt;
};