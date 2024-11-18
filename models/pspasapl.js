// Passes Application

module.exports = (sequelize, Sequelize) => {
  const pspalmas = sequelize.define(
    "pspalmas",
    {
      pspalref: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Application Reference
      },
      pspalrnm: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Application Number
      },
      psappref: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Appointment Reference -- Link to psmbrapp (After Approve)
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Member UID
      },
      pspalsts: {
        type: Sequelize.STRING(10),
        defaultValue: "PEN"
        // Application Status (APRV: PEN - Pending, APV - Approved, REJ - Rejected)
      },
      pspalstd: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Pass Status Date
      },
      pspalapv: {
        type: Sequelize.STRING(255),
        defaultValue: "",
        // Application Approver
      },
      pspalrmk: {
        type: Sequelize.TEXT,
        defaultValue: "",
        // Application Approver Remarks
      },
      pspaldat: {
        type: Sequelize.DATE,
        allowNull: false
        // Pass Applied Date
      },
      pspalprd: {
        type: Sequelize.STRING(10),
        allowNull: false
        // Pass Code -- Link to pspaspar
      },
      pspalcpn: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Contact Person Name
      },
      pspalcpp: {
        type: Sequelize.STRING(25),
        allowNull: false
        // Contact Phone Number
      },
      pspalcpe: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Contact Person Email Address
      },
      pspalrmk: {
        type: Sequelize.TEXT
        // Remarks
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["pspasref", "psappref", "psmbruid"],
        },
      ],
    }
  );

  return pspalmas;
};
