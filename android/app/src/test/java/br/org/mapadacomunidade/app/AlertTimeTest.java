package br.org.mapadacomunidade.app;
import org.junit.Test;
import static org.junit.Assert.assertEquals;
import java.time.Instant;
public class AlertTimeTest {
 @Test public void parsesOfficialTimezoneAndServerMilliseconds()throws Exception{
  long expected=Instant.parse("2026-11-30T12:00:00Z").toEpochMilli();
  assertEquals(expected,CommunityAlertsJob.timestamp("2026-11-30T09:00:00-03:00"));
  assertEquals(expected,CommunityAlertsJob.timestamp("2026-11-30T13:00:00+01:00"));
  assertEquals(expected+123,CommunityAlertsJob.timestamp("2026-11-30T12:00:00.123Z"));
 }
}
