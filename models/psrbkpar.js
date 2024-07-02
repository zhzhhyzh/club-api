// Block Reservation Parameter

module.exports = (sequelize, Sequelize) => {
  const psrbkpar = sequelize.define("psrbkpar", {
    psblkdat: {
      type: Sequelize.DATE,
      allowNull: false
      // Block Start Date
    },
    psblkrmk: {
      type: Sequelize.TEXT,
      // Block Remarks
    },
    psblklrm: {
      type: Sequelize.TEXT,
      // Block Local Remarks
    },
    psblksts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y",
      // Block Status ( General Code - YESORNO, Y - Yes, N - No)
    },
    psblktyp: {
      type: Sequelize.STRING(1),
      defaultValue: "F"
      // Block Type (General Code - BLKTYPE, F - Full Day, P - Partial)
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
          fields: ['psblkdat']
        }
      ]
    });

  return psrbkpar;
};