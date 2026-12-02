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
import type { ResumeContent } from './types';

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

function ClassicPdfDocument({ content }: { content: ResumeContent }) {
  const { personal, summary, education, skills, projects } = content;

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

        {summary.trim() ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.bodyText}>{summary.trim()}</Text>
          </View>
        ) : null}

        {visibleEducation.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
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

        {visibleSkills.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.bodyText}>{visibleSkills.join(' · ')}</Text>
          </View>
        ) : null}

        {visibleProjects.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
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
): Promise<void> {
  const blob = await pdf(<ClassicPdfDocument content={content} />).toBlob();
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
