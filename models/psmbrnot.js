// Member Notification History

module.exports = (sequelize, Sequelize) => {
  const psmbrnot = sequelize.define("psmbrnot", {
    psmbruid: {
      type: Sequelize.STRING(25),
      allowNull: false,
      // Member ID
    },
    psnotttl: {
      type: Sequelize.STRING,
      allowNull: false
      // Notification Title
    },
    psnotbdy: {
      type: Sequelize.TEXT,
      allowNull: false
      // Notification Body
    },
    psnotsts: {
      type: Sequelize.STRING(1),
      defaultValue: "N"
      // Notification Read Status (YESORNO)
    },
    psnotstd: {
      type: Sequelize.DATE,
      // Notification Read Date
    },
    psnottyp: {
      type: Sequelize.STRING(10),
      defaultValue: "SYS"
      // Notification Type (MBRNTP: SYS - System Auto Generated Message, ANN - Announcement)
    },
    psnotann: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Notification Announcement Code
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psnotsts']
        }
      ]
    });

  return psmbrnot;
};