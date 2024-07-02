// Refund Request - Activities

module.exports = (sequelize, Sequelize) => {
  const psrefact = sequelize.define("psrefact", {
    psrefrfn: {
      type: Sequelize.STRING(50),
      allowNull: false,
      // Refund Reference Number - Auto Generate (UUIDV4)
    },
    psactsqn: {
      type: Sequelize.INTEGER,
      allowNull: false,
      // Activity Sequence
    },
    psactrmk: {
      type: Sequelize.TEXT,
      allowNull: false
      // Activity Remarks
    },
    psactpic: {
      type: Sequelize.STRING(50),
      allowNull: false
      // Activity PIC
    },
    psactcst: {
      type: Sequelize.STRING(1),
      allowNull: false
      // Current Status
    },
    psactnst: {
      type: Sequelize.STRING(1),
      allowNull: false
      // New Status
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
          fields: ['psrefrfn', 'psactsqn']
        }
      ]
    });

  return psrefact;
};