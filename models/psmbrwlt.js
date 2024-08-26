// Member Wallet

module.exports = (sequelize, Sequelize) => {
  const psmbrwlt = sequelize.define("psmbrwlt", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    pswltref: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Wallet Reference -- UUIDV4
    },
    pswltcde: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Wallet Type
    },
    pswltbal: {
      type: Sequelize.DECIMAL(15, 2),
      defaultValue: 0.00
      // Wallet Balance
    },
    pswltsts: {
      type: Sequelize.STRING(10),
      defaultValue: "Y"
      // Wallet Status 
    },
    pswltstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Wallet Status Date
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'pswltref', 'pswltcde']
        }
      ]
    });

  return psmbrwlt;
};