// Passes Participant Information

module.exports = (sequelize, Sequelize) => {
  const pspaspac = sequelize.define(
    "pspaspac",
    {
      psappref: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Appointment Reference -- Link to psmbrapp
      },
      pspalref: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Application Reference
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Member UID -- If Applicable
      },
      pspacnme: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Participant Name
      },
      pspaceml: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Participant Email Address
      },
      pspacphn: {
        type: Sequelize.STRING(25),
        defaultValue: ""
        // Participant Phone Number
      },
      pspacidt: {
        type: Sequelize.STRING(10),
        defaultValue: ""
        // Participant ID Type
      },
      pspacidn: {
        type: Sequelize.STRING(20),
        defaultValue: ""
        // Participant ID Number
      },
      pspacatd: {
        type: Sequelize.STRING(10),
        defaultValue: "N"
        // Pass Attendance (YESORNO: Y - Yes, N - No)
      },
      pspasstd: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Pass Status Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psappref", "psmbruid"],
        },
      ],
    }
  );

  return pspaspac;
};
