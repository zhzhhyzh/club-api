// Member Access Denied Log

module.exports = (sequelize, Sequelize) => {
  const psmbracr = sequelize.define("psmbracr", {
    psacrreq: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Request ID
    },
    psacrdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Access Time
    },
    psacrerc: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Error Code
    },
    psacrerm: {
      type: Sequelize.TEXT,
      // Error Message
    },
    psacrinc: {
      type: Sequelize.TEXT
      // Request Incoming
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psacrreq']
        }
      ]
    });

  return psmbracr;
};