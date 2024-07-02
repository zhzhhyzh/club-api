// Banner Image Table

module.exports = (sequelize, Sequelize) => {
    const psbnrimg = sequelize.define("psbnrimg", {
        psbnrsqn: {
            type: Sequelize.INTEGER,
            defaultValue: 1
            // Banner Sequence Number
        },
        psbnrdsc: {
            type: Sequelize.STRING,
            allowNull: false
            // Banner Description
        },
        psbnrimg: {
            type: Sequelize.STRING,
            allowNull: false
            // Banner Images
        },
        psbnrrdr: {
            type: Sequelize.STRING,
            defaultValue: ""
            // Banner Image On Click Redirection
        },
        psbnrsts: {
            type: Sequelize.STRING(1),
            defaultValue: "Y"
            // Banner Status (YESORNO)
        },
        crtuser: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Creation User
        },
        mntuser: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Last Maintained User
        }
    },
        { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psbnrsqn', 'psbnrdsc']
                }
            ]
        });

    return psbnrimg;
};