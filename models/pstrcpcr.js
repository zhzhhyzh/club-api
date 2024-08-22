// Training Course Participants

module.exports = (sequelize, Sequelize) => {
  const pstrcpcr = sequelize.define("pstrcpcr", {
    pstrcref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Training Reference
    },
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Member ID
    },
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pstrcref', 'psmbruid']
        }
      ]
    });

  return pstrcpcr;
};