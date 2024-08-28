// Activity WorkGroup Parameter

module.exports = (sequelize, Sequelize) => {
  const prawrkgp = sequelize.define("prawrkgp", {
    prwrkcde: {
      type: Sequelize.STRING(25),
      allowNull: false,
      unique: 'unique_key'
      // WorkGroup Code
    },
    prwrkdsc: {
      type: Sequelize.STRING(50),
      allowNull: false
      // WorkGroup Description
    },
    prwrklds: {
      type: Sequelize.STRING(50),
      // WorkGroup Local Description
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Maintenance User
    }
  }, { freezeTableName: true },
    {
      uniqueKeys: {
        unique_key: {
          fields: ['prwrkcde']
        }
      },
      indexes: [
        {
          unique: true,
          fields: ['prwrkcde']
        }
      ]
    });

  return prawrkgp;
};