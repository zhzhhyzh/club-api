// Notification Template Table

module.exports = (sequelize, Sequelize) => {
  const psnotipf = sequelize.define(
    "psnotipf",
    {
      psnotcde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Notification Code
      },
      psnotchn: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Notification Channel (NOTCHNL)
      },
      psnotcat: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Notification Category (NOTCATG)
      },
      psnotdsc: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Notification Description
      },
      psnotlds: {
        type: Sequelize.STRING(255),
        defaultValue: "",
        // Notification Local Description
      },
      psnotist: {
        type: Sequelize.STRING(1),
        defaultValue: "Y",
        // Notification Status (YESORNO)
      },
      psnotisd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // Notification Status Date
      },
      psnotlst: {
        type: Sequelize.DATE,
        // Notification Last Sent Date
      },
      psmsptyp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Push Notification Type (MBRNTP: ACTVTY - Activity, ACTION - Action)
      },
      pskeybdy: {
        type: Sequelize.JSON,
        // Push Notification Extra Data
      },
      psmspstp: {
        type: Sequelize.STRING(10),
        defaultValue: "",
        // Push Notification Sub Type (MBRNSTP: MDAUT - Main Driver Authorization, QUOT - Quotation)
      },
      psapvsts: {
        type: Sequelize.STRING(1),
        // Approval Status
      },
      psapvdat: {
        type: Sequelize.DATE,
        // Approval Date
      },
      crtuser: {
        type: Sequelize.STRING(255),
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255),
        // Maintenance User
      },
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psnotcde", "psnotchn"],
        },
      ],
    }
  );

  return psnotipf;
};
