// Block Reservation Session Parameter

module.exports = (sequelize, Sequelize) => {
  const psrbkses = sequelize.define("psrbkses", {
    psblkdat: {
      type: Sequelize.DATE,
      allowNull: false
      // Block Date
    },
    psblkses: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Block Session
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psblkdat']
        }
      ]
    });

  return psrbkses;
};