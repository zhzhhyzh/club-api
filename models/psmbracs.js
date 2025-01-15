// Member Access Log

module.exports = (sequelize, Sequelize) => {
  const psmbracs = sequelize.define("psmbracs", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psfaccde: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Facility Code
    },
    psacsdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Access Time
    },
    psacsreq: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Request ID
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psfaccde']
        }
      ]
    });

  return psmbracs;
};