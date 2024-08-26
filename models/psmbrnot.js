// Member Notification History

module.exports = (sequelize, Sequelize) => {
  const psmbrnot = sequelize.define("psmbrnot", {
    psmbruid: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Member ID
    },
    psmntref: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Member Notification Reference Number
    },
    psnotref: {
      type: Sequelize.STRING(100),
      allowNull: false
      // Notification Reference Number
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
      defaultValue: "ACTVTY"
      // Notification Type (MBRNTP: ACTVTY - Activity, ACTION - Action)
    },
    psnotstp: {
      type: Sequelize.STRING(10),
      defaultValue: ""
      // Notification Sub Type (MBRNSTP: BOOKTC - Book Training Class)
    },
    psnotacc: {
      type: Sequelize.STRING(10),
      defaultValue: "N"
      // Action Completed? (YESORNO)
    },
    psnotacr: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Action History Value
    },
    psnotedm: {
      type: Sequelize.JSON
      // Notification Extra Data
    },
    psnotann: {
      type: Sequelize.STRING(50),
      defaultValue: ""
      // Notification Announcement Code
    },
    psnoturl: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Notification URL
    },
    psnotimg: {
      type: Sequelize.STRING(255),
      defaultValue: ""
      // Notification Image Path
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psmbruid', 'psnotsts', 'psmntref', 'psnotref']
        }
      ]
    });

  return psmbrnot;
};