import {
  Document,
  Link,
  Page,
  StyleSheet,
  Text,
  View,
  pdf,
} from '@react-pdf/renderer';
import { isSafeHttpUrl } from './schemas';
import type { ResumeContent, ResumeTemplate } from './types';

const styles = StyleSheet.create({
  page: {
    backgroundColor: '#FFFFFF',
    color: '#21152A',
    fontFamily: 'Helvetica',
    fontSize: 10.5,
    lineHeight: 1.45,
    paddingTop: 36,
    paddingBottom: 36,
    paddingHorizontal: 40,
  },
  modernPage: {
    backgroundColor: '#FFFFFF',
    color: '#21152A',
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.45,
    flexDirection: 'row',
  },
  modernSidebar: {
    width: '32%',
    backgroundColor: '#21152A',
    color: '#FFF8F2',
    paddingTop: 32,
    paddingBottom: 32,
    paddingHorizontal: 20,
  },
  modernMain: {
    width: '68%',
    paddingTop: 32,
    paddingBottom: 32,
    paddingHorizontal: 26,
  },
  modernName: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    color: '#FFF8F2',
    marginBottom: 8,
  },
  modernContact: {
    fontSize: 8.8,
    color: '#FFF8F2',
    marginBottom: 3,
  },
  modernSidebarSection: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#62566A',
    paddingTop: 10,
  },
  modernSidebarTitle: {
    fontSize: 8.5,
    fontFamily: 'Helvetica-Bold',
    color: '#FF705B',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  modernSkill: {
    fontSize: 9,
    color: '#FFF8F2',
    marginBottom: 3,
  },
  modernSectionTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#21152A',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF705B',
    paddingLeft: 6,
    marginBottom: 6,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#D8CFD9',
    paddingBottom: 10,
    marginBottom: 14,
  },
  name: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#21152A',
    marginBottom: 4,
  },
  contactRow: {
    fontSize: 9.5,
    color: '#62566A',
  },
  link: {
    color: '#21152A',
    textDecoration: 'underline',
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 9,
    fontFamily: 'Helvetica-Bold',
    color: '#62566A',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    borderBottomWidth: 1,
    borderBottomColor: '#D8CFD9',
    paddingBottom: 3,
    marginBottom: 6,
  },
  entry: {
    marginBottom: 7,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: 8,
  },
  entryTitle: {
    fontFamily: 'Helvetica-Bold',
    color: '#21152A',
    fontSize: 10.5,
  },
  entryMeta: {
    fontSize: 9.5,
    color: '#62566A',
  },
  bodyText: {
    fontSize: 10,
    color: '#21152A',
    marginTop: 2,
  },
});

function getVisibleData(content: ResumeContent) {
  const {
    personal,
    summary,
    education,
    skills,
    projects,
    workExperience,
    certifications,
  } = content;

  const contactItems = [
    personal.email.trim(),
    personal.phone.trim(),
    personal.location.trim(),
  ].filter(Boolean);

  const safePortfolioUrl =
    personal.portfolioUrl.trim() && isSafeHttpUrl(personal.portfolioUrl)
      ? personal.portfolioUrl.trim()
      : '';

  const visibleEducation = education.filter(
    (item) =>
      item.institution.trim() ||
      item.degree.trim() ||
      item.graduationYear.trim(),
  );

  const visibleSkills = skills.map((s) => s.trim()).filter(Boolean);

  const visibleProjects = projects.filter(
    (item) => item.name.trim() || item.description.trim() || item.url.trim(),
  );

  const visibleWork = workExperience.filter(
    (item) =>
      item.organization.trim() ||
      item.role.trim() ||
      item.dates.trim() ||
      item.description.trim(),
  );

  const visibleCertifications = certifications.filter(
    (item) =>
      item.name.trim() ||
      item.issuer.trim() ||
      item.year.trim() ||
      item.url.trim(),
  );

  return {
    personal,
    summary,
    contactItems,
    safePortfolioUrl,
    visibleEducation,
    visibleSkills,
    visibleProjects,
    visibleWork,
    visibleCertifications,
  };
}

function SharedMainSections({
  content,
  isModern,
}: {
  content: ResumeContent;
  isModern: boolean;
}) {
  const {
    summary,
    visibleEducation,
    visibleSkills,
    visibleProjects,
    visibleWork,
    visibleCertifications,
  } = getVisibleData(content);

  const titleStyle = isModern ? styles.modernSectionTitle : styles.sectionTitle;

  return (
    <>
      {summary.trim() ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Professional Summary</Text>
          <Text style={styles.bodyText}>{summary.trim()}</Text>
        </View>
      ) : null}

      {visibleWork.length > 0 ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Work Experience</Text>
          {visibleWork.map((entry) => (
            <View key={entry.id} style={styles.entry} wrap={false}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryTitle}>
                  {entry.role.trim() || 'Role'}
                  {entry.organization.trim()
                    ? ` · ${entry.organization.trim()}`
                    : ''}
                </Text>
                {entry.dates.trim() ? (
                  <Text style={styles.entryMeta}>{entry.dates.trim()}</Text>
                ) : null}
              </View>
              {entry.description.trim() ? (
                <Text style={styles.bodyText}>{entry.description.trim()}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {visibleEducation.length > 0 ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Education</Text>
          {visibleEducation.map((entry) => (
            <View key={entry.id} style={styles.entry} wrap={false}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryTitle}>
                  {entry.institution.trim() || 'Institution'}
                </Text>
                {entry.graduationYear.trim() ? (
                  <Text style={styles.entryMeta}>
                    {entry.graduationYear.trim()}
                  </Text>
                ) : null}
              </View>
              {entry.degree.trim() ? (
                <Text style={styles.entryMeta}>{entry.degree.trim()}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}

      {!isModern && visibleSkills.length > 0 ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Skills</Text>
          <Text style={styles.bodyText}>{visibleSkills.join(' · ')}</Text>
        </View>
      ) : null}

      {visibleProjects.length > 0 ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Projects</Text>
          {visibleProjects.map((project) => {
            const safeUrl =
              project.url.trim() && isSafeHttpUrl(project.url)
                ? project.url.trim()
                : '';
            return (
              <View key={project.id} style={styles.entry} wrap={false}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {project.name.trim() || 'Untitled project'}
                  </Text>
                  {safeUrl ? (
                    <Link src={safeUrl} style={styles.link}>
                      {safeUrl}
                    </Link>
                  ) : null}
                </View>
                {project.description.trim() ? (
                  <Text style={styles.bodyText}>
                    {project.description.trim()}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}

      {visibleCertifications.length > 0 ? (
        <View style={styles.section}>
          <Text style={titleStyle}>Certifications</Text>
          {visibleCertifications.map((cert) => {
            const safeUrl =
              cert.url.trim() && isSafeHttpUrl(cert.url) ? cert.url.trim() : '';
            return (
              <View key={cert.id} style={styles.entry} wrap={false}>
                <View style={styles.entryHeader}>
                  <Text style={styles.entryTitle}>
                    {cert.name.trim() || 'Certification'}
                  </Text>
                  {cert.year.trim() ? (
                    <Text style={styles.entryMeta}>{cert.year.trim()}</Text>
                  ) : null}
                </View>
                {cert.issuer.trim() ? (
                  <Text style={styles.entryMeta}>{cert.issuer.trim()}</Text>
                ) : null}
                {safeUrl ? (
                  <Link src={safeUrl} style={styles.link}>
                    {safeUrl}
                  </Link>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

function ResumePdfDocument({
  content,
  template,
}: {
  content: ResumeContent;
  template: ResumeTemplate;
}) {
  const { personal, contactItems, safePortfolioUrl, visibleSkills } =
    getVisibleData(content);

  if (template === 'modern') {
    return (
      <Document>
        <Page size="A4" style={styles.modernPage} wrap>
          <View style={styles.modernSidebar}>
            <Text style={styles.modernName}>
              {personal.fullName.trim() || 'Your Name'}
            </Text>
            {contactItems.map((item, idx) => (
              <Text key={`${item}-${idx}`} style={styles.modernContact}>
                {item}
              </Text>
            ))}
            {safePortfolioUrl ? (
              <Text style={styles.modernContact}>{safePortfolioUrl}</Text>
            ) : null}

            {visibleSkills.length > 0 ? (
              <View style={styles.modernSidebarSection}>
                <Text style={styles.modernSidebarTitle}>Skills</Text>
                {visibleSkills.map((skill, idx) => (
                  <Text key={`${skill}-${idx}`} style={styles.modernSkill}>
                    • {skill}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.modernMain}>
            <SharedMainSections content={content} isModern />
          </View>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        <View style={styles.header}>
          <Text style={styles.name}>
            {personal.fullName.trim() || 'Your Name'}
          </Text>
          {(contactItems.length > 0 || safePortfolioUrl) && (
            <Text style={styles.contactRow}>
              {contactItems.join(' · ')}
              {safePortfolioUrl
                ? `${contactItems.length > 0 ? ' · ' : ''}${safePortfolioUrl}`
                : ''}
            </Text>
          )}
        </View>

        <SharedMainSections content={content} isModern={false} />
      </Page>
    </Document>
  );
}

export function buildPdfFilename(title: string): string {
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${slug || 'untitled-resume'}.pdf`;
}

export async function downloadClassicPdf(
  title: string,
  content: ResumeContent,
  template: ResumeTemplate = 'classic',
): Promise<void> {
  const blob = await pdf(
    <ResumePdfDocument content={content} template={template} />,
  ).toBlob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = buildPdfFilename(title);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  } finally {
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  }
}
