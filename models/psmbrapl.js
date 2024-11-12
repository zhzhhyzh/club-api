// Member Application

module.exports = (sequelize, Sequelize) => {
  const psmbrapl = sequelize.define(
    "psmbrapl",
    {
      psaplref: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Application Reference
      },
      psaplnme: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Applicant Name
      },
      psaplidn: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Applicant ID Number
      },
      psaplidt: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Applicant ID Type (Gencode - IDTYPE)
      },
      psapldat: {
        type: Sequelize.DATE,
        allowNull: false,
        // Application Date
      },
      psapltyp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Application Type
      },
      psaplsts: {
        type: Sequelize.STRING(10),
        // Application Status (Gencode - APRV)
      },
      psaplstd: {
        type: Sequelize.DATE,
        // defaultValue: "",
        // Application Status Date
      },
      psaplapv: {
        type: Sequelize.STRING(255),
        defaultValue: "",
        // Application Approver
      },
      psaplrmk: {
        type: Sequelize.TEXT,
        defaultValue: "",
        // Application Approver Remarks
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        defaultValue: "",
        // Applicant Member ID
      },
      psmbridn: {
        type: Sequelize.STRING(255),
        defaultValue: "",
        // Applicant Lucky Number
      },
      psaplmst: {
        type: Sequelize.STRING(10),
        allowNull:false,
        defaultValue: "",
        // Member Marital Status (MARITAL)
      },
      psaplsps: {
        type: Sequelize.STRING(1),
        defaultValue: "",
        // Spouse Information (Gencode - YESORNO)
      },
      psaplcom: {
        type: Sequelize.STRING(1),
        defaultValue: "",
        // Company Information (Gencode - YESORNO)
      },
      psaplsal: {
        type: Sequelize.STRING(255),
        // Applicant Salutation (Gencode - SALTN)
      },
      psaplpic: {
        type: Sequelize.STRING(255),
        allowNull:false,
        // Applicant Picture
      },
      psaplgen: {
        type: Sequelize.STRING(10),
        allowNull:false,
        // Applicant Gender 
      },
      psapldob: {
        type: Sequelize.STRING(10),
        allowNull:false,
        // Applicant DOB 
      },
      psaplnat: {
        type: Sequelize.STRING(10),
        allowNull:false,
        // Applicant Nationality (Gencode - CNTRY) 
      },
      psaplphn: {
        type: Sequelize.STRING(20),
        allowNull:false,
        // Applicant Contact Number 
      },
      psapleml: {
        type: Sequelize.STRING(255),
        allowNull:false,
        // Applicant Email
      },
      psaplocp: {
        type: Sequelize.STRING(255),
        // allowNull:false,
        // Applicant Occupation
      },
      crtuser: {
        type: Sequelize.STRING(255)
        // Creation User
    },
    mntuser: {
        type: Sequelize.STRING(255)
        // Maintenance User
    }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psaplref"],
        },
      ],
    }
  );

  return psmbrapl;
};
